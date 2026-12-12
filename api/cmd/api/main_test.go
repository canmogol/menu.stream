package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"
)

// roundTripFunc is an http.RoundTripper that needs no socket.
type roundTripFunc func(*http.Request) (*http.Response, error)

// RoundTrip calls f.
func (f roundTripFunc) RoundTrip(r *http.Request) (*http.Response, error) { return f(r) }

// handlerClient returns a client that serves every request from h in memory.
func handlerClient(h http.Handler, timeout time.Duration) *http.Client {
	return &http.Client{
		Timeout: timeout,
		Transport: roundTripFunc(func(r *http.Request) (*http.Response, error) {
			rec := httptest.NewRecorder()
			h.ServeHTTP(rec, r)
			return rec.Result(), nil
		}),
	}
}

func TestLoadConfig(t *testing.T) {
	tests := []struct {
		name    string
		env     map[string]string
		want    string
		wantErr bool
	}{
		{name: "default", env: nil, want: "8080"},
		{name: "set", env: map[string]string{"PORT": "9090"}, want: "9090"},
		{name: "not a number", env: map[string]string{"PORT": "abc"}, wantErr: true},
		{name: "zero", env: map[string]string{"PORT": "0"}, wantErr: true},
		{name: "too big", env: map[string]string{"PORT": "70000"}, wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			cfg, err := loadConfig(func(k string) string { return tt.env[k] })
			if (err != nil) != tt.wantErr {
				t.Fatalf("err = %v, wantErr %v", err, tt.wantErr)
			}
			if err == nil && cfg.port != tt.want {
				t.Errorf("port = %q, want %q", cfg.port, tt.want)
			}
		})
	}
}

func TestHealthcheck(t *testing.T) {
	status := http.StatusOK
	client := handlerClient(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(status)
	}), healthcheckTimeout)

	if err := healthcheck(t.Context(), client, "http://127.0.0.1:8080/healthz"); err != nil {
		t.Errorf("200: err = %v, want nil", err)
	}
	status = http.StatusInternalServerError
	if err := healthcheck(t.Context(), client, "http://127.0.0.1:8080/healthz"); err == nil {
		t.Error("500: err = nil, want an error")
	}
}

func TestHealthcheckTimeout(t *testing.T) {
	client := &http.Client{
		Timeout: 100 * time.Millisecond,
		Transport: roundTripFunc(func(r *http.Request) (*http.Response, error) {
			<-r.Context().Done()
			return nil, r.Context().Err()
		}),
	}
	if err := healthcheck(t.Context(), client, "http://127.0.0.1:8080/healthz"); err == nil {
		t.Error("slow server: err = nil, want a timeout error")
	}
}

func TestRunHealthcheck(t *testing.T) {
	var gotURL string
	up := handlerClient(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotURL = r.URL.String()
		if r.URL.Path != "/healthz" {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		w.WriteHeader(http.StatusOK)
	}), healthcheckTimeout)

	env := func(k string) string {
		if k == "PORT" {
			return "9090"
		}
		return ""
	}
	if code := runHealthcheck(env, io.Discard, up); code != 0 {
		t.Errorf("server up: exit code = %d, want 0", code)
	}
	if gotURL != "http://127.0.0.1:9090/healthz" {
		t.Errorf("called %q, want http://127.0.0.1:9090/healthz", gotURL)
	}

	down := &http.Client{Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
		return nil, io.ErrUnexpectedEOF
	})}
	var msg strings.Builder
	if code := runHealthcheck(env, &msg, down); code != 1 {
		t.Errorf("server down: exit code = %d, want 1", code)
	}
	if !strings.Contains(msg.String(), "healthcheck failed") {
		t.Errorf("stderr = %q, want a failure message", msg.String())
	}

	bad := func(string) string { return "abc" }
	if code := runHealthcheck(bad, io.Discard, up); code != 1 {
		t.Errorf("bad PORT: exit code = %d, want 1", code)
	}
}

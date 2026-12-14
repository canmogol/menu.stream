package httpserver_test

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"

	"github.com/canmogol/menu.stream/api/internal/httpserver"
)

// do sends one GET through the handler and returns the response and the raw log output.
func do(t *testing.T, target, requestID string) (*httptest.ResponseRecorder, string) {
	t.Helper()
	var logs bytes.Buffer
	handler := httpserver.New(slog.New(slog.NewJSONHandler(&logs, nil)))
	req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, target, nil)
	if requestID != "" {
		req.Header.Set("X-Request-Id", requestID)
	}
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	return rec, logs.String()
}

// logEntry parses the one JSON log line.
func logEntry(t *testing.T, raw string) map[string]any {
	t.Helper()
	lines := strings.Split(strings.TrimSpace(raw), "\n")
	if len(lines) != 1 {
		t.Fatalf("want 1 log line, got %d: %q", len(lines), raw)
	}
	var entry map[string]any
	if err := json.Unmarshal([]byte(lines[0]), &entry); err != nil {
		t.Fatalf("log line is not JSON: %v: %q", err, lines[0])
	}
	return entry
}

func TestHealthz(t *testing.T) {
	rec, _ := do(t, "/healthz", "")
	if rec.Code != http.StatusOK {
		t.Errorf("status = %d, want 200", rec.Code)
	}
	if got := rec.Header().Get("Content-Type"); got != "application/json" {
		t.Errorf("Content-Type = %q, want application/json", got)
	}
	if got := rec.Body.String(); got != "{\"status\":\"ok\"}" {
		t.Errorf("body = %q, want {\"status\":\"ok\"}", got)
	}
}

func TestUnknownPathIs404(t *testing.T) {
	for _, path := range []string{"/", "/nope", "/healthz/extra", "/healthz.json"} {
		t.Run(path, func(t *testing.T) {
			rec, logs := do(t, path, "")
			if rec.Code != http.StatusNotFound {
				t.Errorf("status = %d, want 404", rec.Code)
			}
			if got := logEntry(t, logs)["status"]; got != float64(404) {
				t.Errorf("logged status = %v, want 404", got)
			}
		})
	}
}

func TestRequestIDEchoed(t *testing.T) {
	rec, logs := do(t, "/healthz", "abc-123_X.9")
	if got := rec.Header().Get("X-Request-Id"); got != "abc-123_X.9" {
		t.Errorf("response X-Request-Id = %q, want the one sent", got)
	}
	if got := logEntry(t, logs)["request_id"]; got != "abc-123_X.9" {
		t.Errorf("logged request_id = %v, want the one sent", got)
	}
}

func TestRequestIDFallback(t *testing.T) {
	hex32 := regexp.MustCompile("^[0-9a-f]{32}$")
	tests := map[string]string{
		"none":      "",
		"space":     "has space",
		"too long":  strings.Repeat("a", 65),
		"newline":   "abc\ndef",
		"non ascii": "id\u00e9",
		"slash":     "a/b",
	}
	for name, sent := range tests {
		t.Run(name, func(t *testing.T) {
			rec, logs := do(t, "/healthz", sent)
			got := rec.Header().Get("X-Request-Id")
			if !hex32.MatchString(got) {
				t.Fatalf("response X-Request-Id = %q, want 32 hex characters", got)
			}
			if logged := logEntry(t, logs)["request_id"]; logged != got {
				t.Errorf("logged request_id = %v, want %q", logged, got)
			}
		})
	}
}

func TestRequestIDsDiffer(t *testing.T) {
	a, _ := do(t, "/healthz", "")
	b, _ := do(t, "/healthz", "")
	if a.Header().Get("X-Request-Id") == b.Header().Get("X-Request-Id") {
		t.Error("two requests got the same generated id")
	}
}

func TestLogLine(t *testing.T) {
	rec, logs := do(t, "/healthz?token=secret&x=1", "req-1")
	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", rec.Code)
	}
	entry := logEntry(t, logs)

	for _, key := range []string{"time", "level", "method", "path", "status", "duration_ms", "request_id"} {
		if _, ok := entry[key]; !ok {
			t.Errorf("log line has no %q: %v", key, entry)
		}
	}
	want := map[string]any{
		"level":      "INFO",
		"method":     "GET",
		"path":       "/healthz",
		"status":     float64(200),
		"request_id": "req-1",
	}
	for key, value := range want {
		if entry[key] != value {
			t.Errorf("log %s = %v, want %v", key, entry[key], value)
		}
	}
	for _, leaked := range []string{"secret", "token", "x=1", "?"} {
		if strings.Contains(logs, leaked) {
			t.Errorf("log line contains %q: %s", leaked, logs)
		}
	}
}

// TestHealthzDebugLine checks that a debug-level logger also gets one "healthz" line.
func TestHealthzDebugLine(t *testing.T) {
	var logs bytes.Buffer
	opts := &slog.HandlerOptions{Level: slog.LevelDebug}
	handler := httpserver.New(slog.New(slog.NewJSONHandler(&logs, opts)))
	req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/healthz", nil)
	handler.ServeHTTP(httptest.NewRecorder(), req)

	var healthzLines, requestLines int
	for _, line := range strings.Split(strings.TrimSpace(logs.String()), "\n") {
		var entry map[string]any
		if err := json.Unmarshal([]byte(line), &entry); err != nil {
			t.Fatalf("log line is not JSON: %v: %q", err, line)
		}
		switch entry["msg"] {
		case "healthz":
			healthzLines++
			if entry["level"] != "DEBUG" {
				t.Errorf("healthz level = %v, want DEBUG", entry["level"])
			}
			if entry["status"] != "ok" {
				t.Errorf("healthz status = %v, want ok", entry["status"])
			}
			if len(entry) != 4 { // time, level, msg, status
				t.Errorf("healthz line has extra attributes: %v", entry)
			}
		case "request":
			requestLines++
		}
	}
	if healthzLines != 1 {
		t.Errorf("healthz lines = %d, want 1: %q", healthzLines, logs.String())
	}
	if requestLines != 1 {
		t.Errorf("request lines = %d, want 1: %q", requestLines, logs.String())
	}
}

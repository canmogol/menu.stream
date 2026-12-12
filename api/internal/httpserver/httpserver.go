// Package httpserver holds the router, the middleware and the handlers of the API.
package httpserver

import (
	"log/slog"
	"net/http"
)

// New returns the API handler: the router wrapped in the request-id and logging middleware.
func New(logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthz)
	return requestID(accessLog(logger, mux))
}

// healthz answers 200 with {"status":"ok"}.
func healthz(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write([]byte("{\"status\":\"ok\"}"))
}

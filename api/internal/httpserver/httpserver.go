// Package httpserver holds the router, the middleware and the handlers of the API.
package httpserver

import (
	"log/slog"
	"net/http"
)

// New returns the API handler: the router wrapped in the request-id and logging middleware.
func New(logger *slog.Logger) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", healthz(logger))
	return requestID(accessLog(logger, mux))
}

// healthz returns the handler that answers 200 with {"status":"ok"}.
// It also logs a debug line "healthz" with status=ok; at the default INFO level it logs nothing.
func healthz(logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		logger.LogAttrs(r.Context(), slog.LevelDebug, "healthz", slog.String("status", "ok"))
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("{\"status\":\"ok\"}"))
	}
}

package middleware

import (
	"VuzLms/internal/context"
	"log/slog"

	"github.com/gin-gonic/gin"
)

func Logger(c *gin.Context) {
	method := c.Request.Method
	path := c.Request.URL.Path
	if c.Request.URL.RawQuery != "" {
		path += "?" + c.Request.URL.RawQuery
	}

	c.Next()

	requestID := context.GetRequestID(c)
	clientIP := c.ClientIP()

	userID := context.GetUserID(c)
	if userID == "" {
		userID = "<unknown>"
	}

	slog.Info("REQUEST",
		"status", c.Writer.Status(),
		"method", method,
		"path", path,

		"requestID", requestID,
		"userID", userID,
		"clientIP", clientIP,
	)
}

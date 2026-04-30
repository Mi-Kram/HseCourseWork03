package middleware

import (
	"VuzLms/internal/context"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

func InitRequest(c *gin.Context) {
	requestID := uuid.New().String()
	context.SetRequestID(c, requestID)
	c.Next()
}

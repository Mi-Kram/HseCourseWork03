package context

import "github.com/gin-gonic/gin"

const (
	contextRequestID = "request-id"
)

func SetRequestID(c *gin.Context, requestID string) {
	c.Set(contextRequestID, requestID)
}

func GetRequestID(c *gin.Context) string {
	return c.GetString(contextRequestID)
}

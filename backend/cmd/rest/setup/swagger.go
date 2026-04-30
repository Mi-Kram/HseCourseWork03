// @title LMS API
// @version 1.0
// @description This is a LMS API.
// @host localhost:8080
//
// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization
// @description Type "Bearer" followed by a space and JWT token.

package setup

import (
	"VuzLms/internal/common"

	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	// swag init --parseDependency --parseInternal -g cmd/rest/setup/swagger.go --output cmd/rest/docs
	_ "VuzLms/cmd/rest/docs"
)

func setupSwagger(r *gin.Engine, appEnv common.AppEnvironment) {
	if appEnv == common.DEV_ENV {
		r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler))
	}

	// dynamic @host
	// docs.SwaggerInfo.Host = "host:port"
}

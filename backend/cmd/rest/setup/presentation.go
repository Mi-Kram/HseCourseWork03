package setup

import (
	"VuzLms/internal/auth"
	"VuzLms/internal/common"
	"VuzLms/internal/health"
	"VuzLms/internal/info"
	"VuzLms/internal/material"
	"VuzLms/internal/middleware"
	"VuzLms/internal/statistics"
	"VuzLms/internal/student"

	"github.com/gin-gonic/gin"
)

func setupPresentation(app *LmsApp) {
	if app.appEnv == common.DEV_ENV {
		gin.SetMode(gin.DebugMode)
	} else {
		gin.SetMode(gin.ReleaseMode)
	}

	app.engine = gin.New()
	app.engine.MaxMultipartMemory = 1024 * 1024 * 1024

	app.engine.Use(middleware.SetupCors())
	app.engine.Use(middleware.Logger)
	app.engine.Use(gin.Recovery())
	app.engine.Use(middleware.InitRequest)
	app.engine.Use(middleware.HandleError)
	app.engine.Use(middleware.NewAuthorizeMiddleware(app.tokenService, app.userService).Authorize)

	setupSwagger(app.engine, app.appEnv)

	health.SetupHealthController(app.engine)
	info.SetupInfoController(app.engine)
	app.authHandler = auth.NewHandler(app.engine, app.authService, app.userService)
	app.materialHandler = material.NewHandler(app.engine, app.materialService, app.statisticsService)
	app.studentHandler = student.NewHandler(app.engine, app.studentService)
	app.statisticsHandler = statistics.NewHandler(app.engine, app.statisticsService)
}

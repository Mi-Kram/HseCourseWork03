package setup

import (
	"VuzLms/internal/auth"
	"VuzLms/internal/material"
	"VuzLms/internal/statistics"
	"VuzLms/internal/student"
	"VuzLms/internal/user"
)

func setupUsecase(app *LmsApp) {
	app.statisticsService = statistics.NewService(app.statisticsRepository)
	app.userService = user.NewService(app.userRepository)
	app.authService = auth.NewService(app.userRepository, app.authRepository, app.tokenService)
	app.materialService = material.NewService(app.materialRepository, app.fileService)
	app.studentService = student.NewService(app.userService, app.userRepository)
}

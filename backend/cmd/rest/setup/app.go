package setup

import (
	"VuzLms/internal/auth"
	"VuzLms/internal/common"
	"VuzLms/internal/file"
	"VuzLms/internal/material"
	"VuzLms/internal/statistics"
	"VuzLms/internal/student"
	"VuzLms/internal/user"
	"context"
	"database/sql"
	"fmt"
	"log/slog"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
)

func SetupApplication() LmsApp {
	app := LmsApp{}

	setupAppEnv(&app)
	setupLogger(app)

	setupInfrastructure(&app)
	setupUsecase(&app)
	setupPresentation(&app)

	return app
}

type LmsApp struct {
	appEnv common.AppEnvironment
	host   string
	port   int

	engine *gin.Engine

	db *sql.DB

	tokenService auth.TokenService

	userRepository user.UserRepository
	userService    user.UserService

	statisticsRepository statistics.StatisticsRepository
	statisticsService    statistics.StatisticsService
	statisticsHandler    statistics.StatisticsHandler

	authRepository auth.AuthRepository
	authService    auth.AuthService
	authHandler    auth.AuthHandler

	fileService        file.FileService
	materialRepository material.MaterialRepository
	materialService    material.MaterialService
	materialHandler    material.MaterialHandler

	studentService student.StudentService
	studentHandler student.StudentHandler
}

func (app *LmsApp) BuildServer() LmsServer {
	return &lmsServer{
		server: &http.Server{
			Addr:    fmt.Sprintf(":%d", app.port),
			Handler: app.engine,
		},
		app: app,
	}
}

func (app *LmsApp) Close() {
	if err := app.db.Close(); err != nil {
		slog.Error("failed to close databаse", "error", err.Error())
	}
}

type LmsServer interface {
	Run(ctx context.Context)
}

type lmsServer struct {
	server *http.Server
	app    *LmsApp
}

func (s lmsServer) Run(ctx context.Context) {
	exit := make(chan error, 1)
	defer close(exit)

	go func() {
		addr := fmt.Sprintf("%s:%d", s.app.host, s.app.port)
		slog.Info("Server is running", "addr", addr)

		if err := s.server.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			exit <- err
		} else {
			exit <- nil
		}
	}()

	select {
	case <-ctx.Done():
		s.shutdown()

	case err := <-exit:
		if err != nil {
			slog.Error("Server run error", "error", err.Error())
		}
	}
}

func (s lmsServer) shutdown() {
	ctx, cancel := context.WithTimeout(context.Background(), time.Second*5)
	defer cancel()

	slog.Info("Server shutting down")

	if err := s.server.Shutdown(ctx); err != nil {
		slog.Error("Server failed to shutdown", "error", err.Error())

		if err := s.server.Close(); err != nil {
			slog.Error("Server failed to close", "error", err.Error())
		}
		return
	}

	slog.Info("Server stopped")
}

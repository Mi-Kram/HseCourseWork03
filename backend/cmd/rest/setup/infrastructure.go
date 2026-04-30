package setup

import (
	"VuzLms/internal/auth"
	"VuzLms/internal/file"
	"VuzLms/internal/material"
	"VuzLms/internal/statistics"
	"VuzLms/internal/user"
	"database/sql"
	"errors"
	"log/slog"
	"os"
	"strconv"
	"strings"
	"time"

	// _ "github.com/jackc/pgx/v5/stdlib"
	_ "github.com/jackc/pgx/v5/stdlib"
)

func setupInfrastructure(app *LmsApp) {
	app.db = setupDb()

	app.tokenService = setupJwtAuthorization()
	app.fileService = setupFileService()

	app.statisticsRepository = statistics.NewRepository(app.db)
	app.userRepository = user.NewRepository(app.db)
	app.authRepository = auth.NewRepository(app.db)
	app.materialRepository = material.NewRepository(app.db)
}

func setupJwtAuthorization() auth.TokenService {
	accessSecret := os.Getenv("JWT_ACCESS_SECRET")
	refreshSecret := os.Getenv("JWT_REFRESH_SECRET")
	accessExpiring := getEnvUint("JWT_ACCESS_EXPIRING")
	refreshExpiring := getEnvUint("JWT_REFRESH_EXPIRING")

	return auth.NewJwtTokenService(auth.TokenConfig{
		AccessTokenSecret:  accessSecret,
		RefreshTokenSecret: refreshSecret,
		AccessTokenExpiry:  time.Duration(accessExpiring) * time.Minute,
		RefreshTokenExpiry: time.Duration(refreshExpiring) * time.Minute,
	})
}

func getEnvUint(env string) uint64 {
	if val, err := strconv.ParseUint(os.Getenv(env), 10, 64); err == nil {
		return val
	}

	slog.Error("Wrong environment variable", "env", env)
	os.Exit(1)
	return 0
}

func setupDb() *sql.DB {
	dsn, err := getDatabaseUrl()
	if err != nil {
		slog.Error("failed to get database url", "error", err.Error())
		os.Exit(1)
	}

	sqlDB, err := sql.Open("pgx", dsn)
	if err != nil {
		slog.Error("failed to open database driver", "error", err.Error())
		os.Exit(1)
	}

	sqlDB.SetMaxOpenConns(50)                 // max number of connections
	sqlDB.SetMaxIdleConns(25)                 // max number of passive connections (not using)
	sqlDB.SetConnMaxLifetime(time.Hour)       // lifetime for connection
	sqlDB.SetConnMaxIdleTime(time.Minute * 5) // lifetime for passive connection

	if err := sqlDB.Ping(); err != nil {
		slog.Error("failed to ping database", "error", err.Error())
		os.Exit(1)
	}

	return sqlDB
}

func getDatabaseUrl() (string, error) {
	var path string
	if path = os.Getenv("DATABASE_URL_FILE"); path == "" {
		return "", errors.New("DATABASE_URL_FILE is not set")
	}

	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}

	return strings.TrimSpace(string(data)), nil
}

func setupFileService() file.FileService {
	root := os.Getenv("FILES_ROOT")
	return file.NewLocalService(
		root,
		20*1024*1024*1024, // 20 GB
	)
}

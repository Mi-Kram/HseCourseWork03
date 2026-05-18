package setup

import (
	"VuzLms/internal/common"
	"encoding/json"
	"fmt"
	"log/slog"
	"net"
	"os"
	"strconv"
	"strings"
)

func setupLogger(app LmsApp) {
	var logLevel slog.Level
	if app.appEnv == common.DEV_ENV {
		logLevel = slog.LevelDebug
	} else {
		logLevel = slog.LevelInfo
	}

	replaceAttr := func(groups []string, a slog.Attr) slog.Attr {
		if attr, ok := loggerFormatTime(a); ok {
			return *attr
		}
		if attr, ok := loggerFormatSource(a); ok {
			return *attr
		}
		return a
	}

	logger := slog.New(slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{
		Level:       logLevel,
		AddSource:   true,
		ReplaceAttr: replaceAttr,
	}))

	slog.SetDefault(logger)
}

const loggerTimeFormat = "2006.01.02 15:04:05" // YYYY.MM.DD HH:MM:SS

func loggerFormatTime(a slog.Attr) (*slog.Attr, bool) {
	if a.Key != slog.TimeKey || a.Value.Kind() != slog.KindTime {
		return nil, false
	}
	return &slog.Attr{
		Key:   slog.TimeKey,
		Value: slog.StringValue(a.Value.Time().Format(loggerTimeFormat)),
	}, true
}

const sourceProjectPath = `/backend`

func loggerFormatSource(a slog.Attr) (*slog.Attr, bool) {
	if a.Key != slog.SourceKey {
		return nil, false
	}

	source, ok := a.Value.Any().(*slog.Source)
	if !ok {
		return nil, false
	}

	idx := strings.Index(strings.ToLower(source.File), sourceProjectPath)
	if idx == -1 {
		return nil, false
	}

	value := fmt.Sprintf("%s:%d", source.File[idx+len(sourceProjectPath):], source.Line)
	return &slog.Attr{
		Key:   slog.SourceKey,
		Value: slog.StringValue(value),
	}, true
}

func setupAppEnv(app *LmsApp) {
	envStr := os.Getenv("APP_ENVIRONMENT")
	switch envStr {
	case "DEVELOPMENT":
		app.appEnv = common.DEV_ENV
	case "TESTING":
		app.appEnv = common.TEST_ENV
	default: // PRODUCTION
		app.appEnv = common.PROD_ENV
	}

	app.port = 8080
	if prt, err := strconv.Atoi(os.Getenv("APP_PORT")); err == nil && app.port >= 0 {
		app.port = prt
	}

	// app.host = getLocalIP()
}

func getLocalIP() string {
	conn, err := net.Dial("udp", "8.8.8.8:80")
	if err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
	defer conn.Close()
	return conn.LocalAddr().(*net.UDPAddr).IP.String()
}

func readJsonSecretFromEnv[T any](env string, obj *T) error {
	filePath := os.Getenv(env)
	if filePath == "" {
		return fmt.Errorf("%s not set", env)
	}

	if err := readJsonSecretFromFilePath(filePath, obj); err != nil {
		return fmt.Errorf("%s: %w", env, err)
	}

	return nil
}

func readJsonSecretFromFilePath[T any](filePath string, obj *T) error {
	data, err := os.ReadFile(filePath)
	if err != nil {
		return fmt.Errorf("failed to read file: %w", err)
	}

	if err = json.Unmarshal(data, obj); err != nil {
		return fmt.Errorf("failed to unmarshal json: %w", err)
	}

	return nil
}

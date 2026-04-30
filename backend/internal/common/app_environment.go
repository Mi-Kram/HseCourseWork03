package common

type AppEnvironment string

const (
	DEV_ENV  AppEnvironment = "DEVELOPMENT"
	TEST_ENV AppEnvironment = "TESTING"
	PROD_ENV AppEnvironment = "PRODUCTION"
)

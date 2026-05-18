@echo off
setlocal enabledelayedexpansion
chcp 65001 > nul

if "%1"=="" goto help
if "%1"=="help" goto help
if "%1"=="build" goto build
if "%1"=="init-network" goto init-network
if "%1"=="swaggo" goto swaggo
if "%1"=="run-seed-admin" goto run-seed-admin
if "%1"=="run-lms" goto run-lms
if "%1"=="run-web" goto run-web
if "%1"=="up" goto up
if "%1"=="up-dev" goto up-dev
if "%1"=="up-maintain" goto up-maintain
if "%1"=="clean" goto clean

echo invalid call
goto:eof

:help
echo Available commands:
echo   make.bat build          - Save docker images to production
echo   make.bat init-network   - Create mtc_lms_network if not exists
echo   make.bat swaggo         - Generate swagger documentation
echo   make.bat run-seed-admin - Init env variables and runs seed-admin app
echo   make.bat run-lms        - Init env variables and runs server app
echo   make.bat run-web        - Run web app
echo   make.bat up             - Run Docker Compose Prod
echo   make.bat up-dev         - Run Docker Compose Dev
echo   make.bat up-maintain    - Run Docker Compose Maintain
echo   make.bat clean          - Stop and clean containers
goto:eof


:build
set "RestApiV=1.0.0"
set "AdminSeedV=1.0.0"
set "WebClientV=1.0.0"
set "REGISTRY=hse-mtc"

docker build -t %REGISTRY%/rest-api:%RestApiV% -f ./backend/Dockerfile.rest-api ./backend
if %errorlevel% neq 0 (
    echo Error building rest-api
    exit /b %errorlevel%
)

docker build -t %REGISTRY%/admin-seed:%AdminSeedV% -f ./backend/Dockerfile.admin-seed ./backend
if %errorlevel% neq 0 (
    echo Error building admin-seed
    exit /b %errorlevel%
)

docker build -t %REGISTRY%/web-client:%WebClientV% --build-arg NODE_ENV=production -f ./frontend/Dockerfile ./frontend
if %errorlevel% neq 0 (
    echo Error building web-client
    exit /b %errorlevel%
)

docker save -o %REGISTRY%-lib %REGISTRY%/rest-api:%RestApiV% %REGISTRY%/admin-seed:%AdminSeedV% %REGISTRY%/web-client:%WebClientV% postgres:17-alpine dpage/pgadmin4:8.12
if %errorlevel% neq 0 (
    echo Error saving images
    exit /b %errorlevel%
)

echo Done. Output %REGISTRY%-lib
echo Use: docker load -i %REGISTRY%-lib
goto:eof



:init-network
docker network create mtc_lms_network 2>nul

set "network_found=0"
for /f "tokens=*" %%i in ('docker network list --format "{{.Name}}"') do (
    if "%%i"=="mtc_lms_network" (
        set "network_found=1"
    )
)

if %network_found% equ 0 (
    echo ERROR: Network 'mtc_lms_network' is not found!
    exit /b 1
)
goto:eof




:up
call :init-network
if "%2"=="build" (
    docker compose --profile prod up -d --build
) else (
    docker compose --profile prod up -d
)
goto:eof



:up-dev
call :init-network
docker compose --profile dev up -d --build
goto:eof



:swaggo
swag init --parseDependency --parseInternal -g backend/cmd/rest/setup/swagger.go --output backend/cmd/rest/docs
goto:eof



:run-seed-admin
set "DATABASE_URL_FILE=C:/Users/Михаил/Desktop/Курсач/3 курс/project/src/secrets.dev/database_url.txt"
set "ADMIN_FILE=C:/Users/Михаил/Desktop/Курсач/3 курс/project/src/secrets/admin_credentials.txt"
pushd backend
go run ./cmd/seed-admin/main.go ./cmd/seed-admin/seed.go ./cmd/seed-admin/db.go
popd
goto:eof



:run-lms
set "APP_ENVIRONMENT=DEVELOPMENT"
set "APP_PORT=8080"
set "DATABASE_URL_FILE=C:/Users/Михаил/Desktop/Курсач/3 курс/project/src/secrets.dev/database_url.txt"
set "FILE_STORAGE_FILE=C:/Users/Михаил/Desktop/Курсач/3 курс/project/src/secrets.dev/file_storage.txt"
set "JWT_FILE=C:/Users/Михаил/Desktop/Курсач/3 курс/project/src/secrets/jwt_config.txt"
pushd backend
go run ./cmd/rest/main.go
popd
goto:eof



:run-web
pushd frontend
npm run dev
popd
goto:eof



:up-maintain
call :init-network
docker compose --profile maintain up -d --build
goto:eof



:clean
docker compose --profile "*" stop
@REM docker network rm mtc_lms_network 2>nul || echo Could not remove network or already removed
goto:eof
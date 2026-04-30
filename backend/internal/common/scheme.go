package common

import (
	"fmt"
	"net/http"
)

type DefaultErrorResponse struct {
	Message string `json:"error"`
	Status  int    `json:"-"`
	Err     error  `json:"-"`
}

func (e DefaultErrorResponse) Error() string {
	return fmt.Sprintf("[%s] %v", e.Message, e.Err)
}

func (e DefaultErrorResponse) WithMessage(msg string) DefaultErrorResponse {
	e.Message = msg
	return e
}

func (e DefaultErrorResponse) WithError(err error) DefaultErrorResponse {
	e.Err = err
	return e
}

var ErrBadRequest = DefaultErrorResponse{
	Message: "bad request",
	Status:  http.StatusBadRequest,
}

var ErrNotFound = DefaultErrorResponse{
	Message: "not found",
	Status:  http.StatusNotFound,
}

var ErrUnauthorized = DefaultErrorResponse{
	Message: "unauthorized",
	Status:  http.StatusUnauthorized,
}

var ErrForbidden = DefaultErrorResponse{
	Message: "forbidden",
	Status:  http.StatusForbidden,
}

var ErrInternalServerError = DefaultErrorResponse{
	Message: "internal server error",
	Status:  http.StatusInternalServerError,
}

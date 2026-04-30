package file

import "io"

type FileService interface {
	Get(materialID string) (io.ReadCloser, error)
	Put(materialID string, content io.Reader, contentSize int64) error
	Delete(materialsID ...string) ([]string, []error)
}

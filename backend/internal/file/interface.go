package file

import (
	"context"
	"io"
)

type FileService interface {
	Get(ctx context.Context, materialID string) (io.ReadCloser, error)
	Put(ctx context.Context, materialID string, content io.Reader, metadata FileMetadata) error
	Delete(ctx context.Context, materialsID ...string) ([]string, []error)
}

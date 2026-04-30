package file

import (
	"VuzLms/internal/common"
	"fmt"
	"io"
	"log/slog"
	"os"
	"path/filepath"
)

type localFileService struct {
	root         string
	minFreeSpace int64
}

func NewLocalService(root string, minFreeSpace int64) FileService {
	return &localFileService{
		root:         root,
		minFreeSpace: minFreeSpace,
	}
}

func (s localFileService) getMaterialPath(materialID string) string {
	return filepath.Join(s.root, materialID)
}

func (s localFileService) Get(materialID string) (io.ReadCloser, error) {
	path := s.getMaterialPath(materialID)
	f, err := os.Open(path)

	if err != nil {
		if os.IsNotExist(err) {
			return nil, common.ErrNotFound
		}
		slog.Error("failed to open material file", "materialID", materialID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return f, nil
}

func (s localFileService) Put(materialID string, content io.Reader, contentSize int64) error {
	path := s.getMaterialPath(materialID)

	dir := filepath.Dir(path)
	if err := os.MkdirAll(dir, 0755); err != nil {
		slog.Error("failed to create directory", "materialID", materialID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	if err := s.ensureEnoughFreeSpace(dir, contentSize); err != nil {
		return err
	}

	f, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_TRUNC, 0600)
	if err != nil {
		slog.Error("failed to open file", "materialID", materialID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	defer f.Close()

	if _, err = io.Copy(f, content); err != nil {
		slog.Error("failed to copy content", "materialID", materialID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	if err = f.Sync(); err != nil {
		slog.Error("failed to sync content", "materialID", materialID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (s localFileService) ensureEnoughFreeSpace(path string, contentSize int64) error {
	freeBytes, err := getAvailableBytes(path)
	if err != nil {
		return fmt.Errorf("get available disk space: %w", err)
	}

	required := uint64(contentSize + s.minFreeSpace)
	if freeBytes < required {
		slog.Error("not enough disk space", "available", freeBytes, "required", required)
		return common.ErrInternalServerError.WithMessage(fmt.Sprintf(
			"not enough disk space: available=%d bytes, required=%d bytes",
			freeBytes,
			required,
		))
	}

	return nil
}

func (s localFileService) Delete(materialsID ...string) ([]string, []error) {
	if len(materialsID) == 0 {
		return nil, nil
	}

	removed := make([]string, 0, len(materialsID))
	errs := make([]error, 0, len(materialsID))

	for _, id := range materialsID {
		if err := s.DeleteSingleFileContent(id); err != nil {
			errs = append(errs, err)
		} else {
			removed = append(removed, id)
		}
	}

	return removed, errs
}

func (s localFileService) DeleteSingleFileContent(materialID string) error {
	path := s.getMaterialPath(materialID)

	if err := os.Remove(path); err != nil {
		if !os.IsNotExist(err) {
			slog.Error("failed to delete file", "materialID", materialID, "error", err.Error())
			return common.ErrInternalServerError.WithError(err)
		}
	}

	return nil
}

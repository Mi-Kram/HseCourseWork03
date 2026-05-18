package material

import (
	"VuzLms/internal/file"
	"context"
	"io"
	"log/slog"
)

type materialService struct {
	repository  MaterialRepository
	fileService file.FileService
}

func NewService(repository MaterialRepository, fileService file.FileService) MaterialService {
	return &materialService{
		repository:  repository,
		fileService: fileService,
	}
}

func (s materialService) GetMaterials(sectionID *string) ([]Section, []Material, error) {
	return s.repository.GetMaterials(sectionID)
}

func (s materialService) GetMaterialInfo(materialID string) (*Material, error) {
	return s.repository.GetMaterialInfo(materialID)
}

func (s materialService) GetMaterialContent(materialID string) (io.ReadCloser, error) {
	if err := s.checkMaterialExistance(materialID); err != nil {
		return nil, err
	}
	return s.fileService.Get(context.Background(), materialID)
}

func (s materialService) GetSectionPath(sectionID string) ([]Section, error) {
	if err := s.checkSectionExistance(sectionID); err != nil {
		return nil, err
	}

	sections, err := s.repository.GetSectionPath(sectionID)
	if err != nil {
		return nil, err
	}

	var parentID string
	set := make(map[string]Section, len(sections)*2)
	for _, s := range sections {
		if s.ParentID == nil {
			parentID = ""
		} else {
			parentID = *s.ParentID
		}
		set[parentID] = s
	}

	res := make([]Section, 0, len(sections))
	last := set[""]
	res = append(res, last)

	for len(res) != len(sections) {
		last = set[last.ID]
		res = append(res, last)
	}

	return res, nil
}

func (s materialService) checkMaterialExistance(materialID string) error {
	if _, err := s.repository.GetMaterialInfo(materialID); err != nil {
		return err
	}
	return nil
}

func (s materialService) checkSectionExistance(sectionID string) error {
	if _, err := s.repository.GetSectionById(sectionID); err != nil {
		return err
	}
	return nil
}

func (s materialService) CreateSection(section *Section) error {
	if section.ParentID != nil {
		if err := s.checkSectionExistance(*section.ParentID); err != nil {
			return err
		}
	}

	return s.repository.CreateSection(section)
}

func (s materialService) CreateMaterial(material *Material, content io.Reader, metadata file.FileMetadata) error {
	if err := s.checkSectionExistance(material.SectionID); err != nil {
		return err
	}

	if err := s.repository.CreateMaterial(material); err != nil {
		return err
	}

	if err := s.fileService.Put(context.Background(), material.ID, content, metadata); err != nil {
		if err := s.repository.DeleteMaterials(material.ID); err != nil {
			slog.Error("material was created but file content was not uploaded", "materialID", material.ID)
			return err
		}
		return err
	}

	return nil
}

func (s materialService) DeleteSection(sectionID string) error {
	if err := s.checkSectionExistance(sectionID); err != nil {
		return err
	}

	materialsId, err := s.repository.GetMaterialsIdRecursively(&sectionID)
	if err != nil {
		return err
	}

	if len(materialsId) == 0 {
		return s.repository.DeleteSection(sectionID)
	}

	removed, errs := s.fileService.Delete(context.Background(), materialsId...)
	if len(materialsId) == len(removed) {
		return s.repository.DeleteSection(sectionID)
	}

	if err = s.repository.DeleteMaterials(removed...); err != nil {
		return err
	}
	if len(errs) != 0 {
		return errs[0]
	}

	return nil
}

func (s materialService) DeleteMaterial(materialID string) error {
	if err := s.checkMaterialExistance(materialID); err != nil {
		return err
	}

	_, errs := s.fileService.Delete(context.Background(), materialID)
	if len(errs) != 0 {
		return errs[0]
	}

	return s.repository.DeleteMaterials(materialID)
}

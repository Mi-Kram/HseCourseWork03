package material

import (
	"VuzLms/internal/file"
	"io"
)

type MaterialService interface {
	GetMaterials(sectionID *string) ([]Section, []Material, error)
	GetMaterialInfo(materialID string) (*Material, error)
	GetMaterialContent(materialID string) (io.ReadCloser, error)

	GetSectionPath(sectionID string) ([]Section, error)

	CreateSection(section *Section) error
	CreateMaterial(material *Material, content io.Reader, metadata file.FileMetadata) error

	DeleteSection(sectionID string) error
	DeleteMaterial(materialID string) error
}

type MaterialRepository interface {
	GetMaterials(sectionID *string) ([]Section, []Material, error)
	GetMaterialInfo(materialID string) (*Material, error)
	GetMaterialsIdRecursively(sectionID *string) ([]string, error)

	GetSectionPath(sectionID string) ([]Section, error)

	GetSectionById(sectionID string) (*Section, error)

	CreateSection(section *Section) error
	CreateMaterial(material *Material) error

	DeleteSection(sectionID string) error
	DeleteMaterials(materialsID ...string) error
}

package material

import (
	"VuzLms/internal/common"
	"fmt"
	"strings"
)

func trimStringPtr(desc *string) *string {
	if desc == nil {
		return nil
	}

	d := strings.TrimSpace(*desc)
	if d == "" {
		return nil
	}

	return &d
}

func validateCreateMaterialRequest(dto CreateMaterialRequest) (*Material, error) {
	m := Material{
		Title:       strings.TrimSpace(dto.Title),
		Description: trimStringPtr(dto.Description),
		Type:        dto.Type,
		SectionID:   dto.SectionID,
	}

	if len(m.Title) == 0 {
		return nil, common.ErrBadRequest.WithMessage("title is empty")
	}
	if 255 < len(m.Title) {
		return nil, common.ErrBadRequest.WithMessage("title is too long")
	}

	if dto.Type != MaterialTypePdf && dto.Type != MaterialTypeVideo &&
		dto.Type != MaterialTypeImage && dto.Type != MaterialTypeStaticTest {
		return nil, common.ErrBadRequest.WithMessage("invalid type")
	}

	return &m, nil
}

func checkTitleExtension(m *Material, defaultFilename string) {
	extIdx := strings.LastIndex(defaultFilename, ".")
	if extIdx == -1 {
		return
	}
	ext := strings.ToLower(defaultFilename[extIdx:])

	if !strings.HasSuffix(strings.ToLower(m.Title), ext) {
		m.Title = fmt.Sprintf("%s%s", m.Title, ext)
	}
}

func validateCreateSectionRequest(dto CreateSectionRequest) (*Section, error) {
	s := Section{
		Name:     strings.TrimSpace(dto.Name),
		ParentID: trimStringPtr(dto.ParentID),
	}

	if len(s.Name) == 0 {
		return nil, common.ErrBadRequest.WithMessage("name is empty")
	}
	if 255 < len(s.Name) {
		return nil, common.ErrBadRequest.WithMessage("name is too long")
	}

	return &s, nil
}

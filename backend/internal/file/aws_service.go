package file

import (
	"VuzLms/internal/common"
	"context"
	"fmt"
	"io"
	"log/slog"

	"github.com/aws/aws-sdk-go-v2/aws"
	"github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
	"github.com/aws/aws-sdk-go-v2/service/s3/types"
)

type awsFileService struct {
	client *s3.Client
	bucket string
}

func NewAwsService(endpoint, region, accessKey, secretKey, bucket string) (FileService, error) {
	cfg, err := config.LoadDefaultConfig(
		context.Background(),
		config.WithRegion(region),
		config.WithCredentialsProvider(
			credentials.NewStaticCredentialsProvider(accessKey, secretKey, ""),
		),
	)

	if err != nil {
		return nil, err
	}

	client := s3.NewFromConfig(cfg, func(o *s3.Options) {
		o.BaseEndpoint = aws.String(endpoint)
		o.UsePathStyle = true
	})

	return &awsFileService{
		client: client,
		bucket: bucket,
	}, nil
}

func (s awsFileService) ensureBucketExists() {
	s.client.CreateBucket(context.Background(), &s3.CreateBucketInput{
		Bucket: aws.String(s.bucket),
	})
}

func (s awsFileService) Get(ctx context.Context, materialID string) (io.ReadCloser, error) {
	result, err := s.client.GetObject(ctx, &s3.GetObjectInput{
		Bucket: aws.String(s.bucket),
		Key:    aws.String(materialID),
	})

	if err != nil {
		slog.Error(
			"failed to get material file from S3",
			"materialID", materialID,
			"error", err.Error(),
		)
		return nil, common.ErrInternalServerError.WithError(err)
	}

	// if result.ContentType != nil {
	// 	metadata.ContentType = *result.ContentType
	// }
	// if result.ContentLength != nil {
	// 	metadata.ContentLength = *result.ContentLength
	// }
	// if result.Metadata != nil {
	// 	if filename, ok := result.Metadata["filename"]; ok {
	// 		metadata.Filename = filename
	// 	}
	// }

	return result.Body, nil
}

func (s awsFileService) Put(ctx context.Context, materialID string, content io.Reader, metadata FileMetadata) error {
	s.ensureBucketExists()

	putInput := &s3.PutObjectInput{
		Bucket:   aws.String(s.bucket),
		Key:      aws.String(materialID),
		Body:     content,
		Metadata: map[string]string{},
	}

	if metadata.ContentType != "" {
		putInput.ContentType = aws.String(metadata.ContentType)
	}
	if metadata.Filename != "" {
		putInput.Metadata["filename"] = metadata.Filename
		putInput.ContentDisposition = aws.String(
			fmt.Sprintf(`attachment; filename="%s"`, metadata.Filename),
		)
	}
	if metadata.ContentLength > 0 {
		putInput.ContentLength = aws.Int64(metadata.ContentLength)
	}

	if _, err := s.client.PutObject(ctx, putInput); err != nil {
		slog.Error(
			"failed to put material file to S3",
			"materialID", materialID,
			"error", err,
		)
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (s awsFileService) Delete(ctx context.Context, materialsID ...string) ([]string, []error) {
	if len(materialsID) == 0 {
		return nil, nil
	}

	objects := make([]types.ObjectIdentifier, 0, len(materialsID))
	for _, materialID := range materialsID {
		objects = append(objects, types.ObjectIdentifier{
			Key: aws.String(materialID),
		})
	}

	_, err := s.client.DeleteObjects(ctx, &s3.DeleteObjectsInput{
		Bucket: aws.String(s.bucket),
		Delete: &types.Delete{
			Objects: objects,
			Quiet:   aws.Bool(true),
		},
	})
	if err != nil {
		slog.Error(
			"failed to delete material files from S3",
			"materialIDs", materialsID,
			"error", err,
		)

		return []string{}, []error{common.ErrInternalServerError.WithError(err)}
	}

	return materialsID, []error{}
}

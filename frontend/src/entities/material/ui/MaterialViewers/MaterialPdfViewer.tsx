import Box from '@mui/material/Box';
import { useMemo } from 'react';
import { PdfViewer } from '@/shared/ui/PdfViewer';
import { FullScreenViewer } from '@/shared/ui/FullScreenViewer';
import { getFilenameWithoutExtension } from '@/shared/lib/file';

export function MaterialPdfViewer(props: {
  materialID: string;
  title: string;
  blob: Blob | null;
  isLoading?: boolean;
}) {
  const { materialID, title, blob, isLoading } = props;

  const normalizedBlob = useMemo(() => {
    if (!blob) return null;

    if (blob.type === 'application/pdf') {
      return blob;
    }

    return new Blob([blob], { type: 'application/pdf' });
  }, [blob]);

  const viewer = (
    <PdfViewer materialID={materialID} blob={normalizedBlob} isLoading={isLoading} />
  );

  return (
    <FullScreenViewer
      title={title ? getFilenameWithoutExtension(title) : 'Документ'}
      openOn="click"
      trigger={
        <Box
          sx={{
            justifyItems: 'center',
            width: '100%',
            maxWidth: '1100px',
            height: '80vh'
          }}
        >
          {/* <PdfViewer
            materialID={materialID}
            blob={blob}
            isLoading={isLoading}
            /> */}
          {viewer}
        </Box>
      }
      renderContent={() => (
        <Box
          sx={{
            justifySelf: 'center',
            justifyItems: 'center',
            width: '100%',
            maxWidth: '1100px',
            height: '100%'
          }}
        >
          {/* <PdfViewer
            materialID={materialID}
            blob={blob}
            isLoading={isLoading}
            /> */}
            {viewer}
        </Box>
      )}
    />
  );
}

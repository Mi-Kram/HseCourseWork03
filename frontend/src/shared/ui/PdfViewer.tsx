import { useLayoutEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import { Document, Page, pdfjs } from 'react-pdf';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useElementWidth } from '../lib/elementWidth';
import { useLocation } from 'react-router-dom';

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

type PdfViewerProps = {
  materialID: string;
  blob: Blob | null;
  isLoading?: boolean;
};

export function PdfViewer(props: PdfViewerProps) {
  const { materialID, blob, isLoading } = props;
  const [numPages, setNumPages] = useState(0);
  const location = useLocation();

  const viewerKey = useMemo(() => `${materialID}:${location.key}`, [materialID, location.key]);

  const { ref: wrapRef, getWidth: getWidth } = useElementWidth<HTMLDivElement>();

  useLayoutEffect(() => {
    setNumPages(0);
  }, [viewerKey, blob]);

  const loader = (
    <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center' }}>
      <CircularProgress />
    </Box>
  );

  if (isLoading) return loader;

  if (!blob) {
    return (
      <Paper sx={{ p: 3, borderStyle: 'dashed' }}>
        <Typography sx={{ opacity: 0.75 }}>Файл не загружен.</Typography>
      </Paper>
    );
  }

  const pageWidth = getWidth();
  
  return (
    <Box
      sx={{ 
        display: 'flex',
        height: '100%',
        width: '100%',
        justifyItems: 'center',
        overflow: 'auto',
        background: 'transparent',
      }}>

      <Paper
        sx={{
          bgcolor: 'rgba(0,0,0,0.15)',
          overflow: 'auto',
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <Box ref={wrapRef} sx={{ width: '100%', mx: 'auto' }}>
          <Document
            key={viewerKey}
            file={blob}
            externalLinkTarget="_blank"
            onLoadSuccess={(p) => setNumPages(p.numPages)}
            loading={loader}
            error={<Typography color="error">Не удалось открыть PDF</Typography>}
            onLoadError={(err) => {
              console.error(err);
            }}
          >
            <Box sx={{ display: 'grid', gap: '2px' }}>
              {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
                <Box
                  key={page}
                  sx={{
                    bgcolor: 'white',
                    overflow: 'hidden',
                    boxShadow: 1,
                  }}
                >
                  <Page
                    pageNumber={page}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                    width={pageWidth}
                  />
                </Box>
              ))}
            </Box>
          </Document>
        </Box>
      </Paper>
    </Box>
  );
}

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Material } from '@/entities/material/model/types';
import { MaterialImageViewer } from './MaterialViewers/MaterialImageViewer';
import { MaterialVideoViewer } from './MaterialViewers/MaterialVideoViewer';
import { MaterialPdfViewer } from './MaterialViewers/MaterialPdfViewer';
import { MaterialStaticTestViewer } from './MaterialViewers/MaterialStaticTestViewer';

export function MaterialViewer(props: {
  material: Material;
  blob: Blob | null;
  isLoading?: boolean;
}) {
  const { material, blob, isLoading } = props;

  if (material.type === 'image') {
    return (
      <MaterialImageViewer
        title={material.title}
        blob={blob}
        isLoading={isLoading}
        />
    );
  }

  if (material.type === 'video') {
    return (
      <MaterialVideoViewer
        title={material.title}
        blob={blob}
        isLoading={isLoading}
        />
    );
  }

  if (material.type === 'pdf') {
    return (
      <MaterialPdfViewer
        materialID={material.id}
        title={material.title}
        blob={blob}
        isLoading={isLoading}
        />
    );
  }

  if (material.type === 'statictest') {
    return (
      <MaterialStaticTestViewer
        blob={blob}
        isLoading={isLoading}
        />
    );
  }
  
  return (
    <Box onContextMenu={(e) => e.preventDefault()}>
      <Typography>Unknow material type</Typography>
    </Box>
  );
}

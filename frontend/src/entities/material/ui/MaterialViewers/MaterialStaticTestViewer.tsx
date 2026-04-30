import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

export function MaterialStaticTestViewer(props: {
  blob: Blob | null;
  isLoading?: boolean;
}) {
  const { blob, isLoading } = props;
  const [isFailed, setIsFailed] = useState<boolean>(false);

  const executeScripts = (doc: Document) => {
    const scripts = doc.getElementsByTagName('script');
    
    for (let i = 0; i < scripts.length; i++) {
      const oldScript = scripts[i];
      const newScript = doc.createElement('script');
      
      // Копируем все атрибуты
      Array.from(oldScript.attributes).forEach(attr => {
        newScript.setAttribute(attr.name, attr.value);
      });
      
      if (oldScript.src) {
        newScript.src = oldScript.src;
      } else {
        newScript.textContent = oldScript.textContent;
      }
      
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    }
  };

  useEffect(() => {
    if (!blob) {
      setIsFailed(true);
      return;
    }
    
    blob.text().then((html) => {
      window.addEventListener('popstate', () => window.location.reload());
      
      const newDoc = document.implementation.createHTMLDocument();
      newDoc.documentElement.innerHTML = html;
      
      while (document.documentElement.firstChild) {
        document.documentElement.removeChild(document.documentElement.firstChild);
      }
      
      const nodes = newDoc.documentElement.childNodes;
      for (let i = 0; i < nodes.length; i++) {
        document.documentElement.appendChild(nodes[i]);
      }
      
      executeScripts(document);
    })
    .catch(setIsFailed);
  }, [blob]);

  

  if (isLoading) {
    return (
      <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!blob || isFailed) {
    return (
      <Paper sx={{ p: 3, borderStyle: 'dashed' }}>
        <Typography sx={{ opacity: 0.75 }}>Тест не загружен.</Typography>
      </Paper>
    );
  }

  return <></>
}

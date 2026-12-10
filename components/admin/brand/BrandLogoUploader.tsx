'use client';

import React, { useState } from 'react';
import { BrandLogos, CATEDRAL_PARISH_ID } from '@/lib/brand';
import { createClient } from '@/utils/supabase/client';
import { trimTransparentImage } from '@/lib/media/trimLogo';
import { BrandLogoWizard } from './BrandLogoWizard';

interface BrandLogoUploaderProps {
  logos: BrandLogos;
  onChangeLogo: (key: keyof BrandLogos, url: string) => void;
  parishId?: string;
  parishName?: string;
  onSave?: () => void;
  isSaving?: boolean;
  isDirty?: boolean;
}

export function BrandLogoUploader({
  logos,
  onChangeLogo,
  parishId = CATEDRAL_PARISH_ID,
  parishName = 'Catedral de Colatina',
  onSave,
  isSaving = false,
  isDirty = false,
}: BrandLogoUploaderProps) {
  const [uploadingKey, setUploadingKey] = useState<keyof BrandLogos | null>(null);

  const handleFileUpload = async (key: keyof BrandLogos, file: File) => {
    try {
      setUploadingKey(key);
      const processedFile = await trimTransparentImage(file);
      const supabase = createClient();

      const ext = processedFile.name.split('.').pop() || 'png';
      const cleanName = processedFile.name.replace(/[^a-zA-Z0-9]/g, '_');
      const filePath = `${parishId}/logos/${Date.now()}_${key}_${cleanName}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('brand_assets')
        .upload(filePath, processedFile, {
          contentType: processedFile.type || 'image/png',
          upsert: true,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: publicUrlData } = supabase.storage
        .from('brand_assets')
        .getPublicUrl(filePath);

      if (publicUrlData?.publicUrl) {
        onChangeLogo(key, publicUrlData.publicUrl);
      }
    } catch (err: any) {
      console.error('[BrandLogoUploader Error]:', err);
      alert('Erro ao enviar imagem do brasão. Verifique sua conexão.');
    } finally {
      setUploadingKey(null);
    }
  };

  return (
    <BrandLogoWizard
      logos={logos}
      parishName={parishName}
      uploadingKey={uploadingKey}
      onUploadFile={handleFileUpload}
      onChangeLogo={onChangeLogo}
      onSave={onSave}
      isSaving={isSaving}
      isDirty={isDirty}
    />
  );
}

import React from 'react';
import JsonToCsv from '@/pages/json-to-csv';

export function JsonToCsvLegacyBridge({ toolSlug = 'json-to-csv' }: { toolSlug?: string }) {
  return <JsonToCsv toolSlug={toolSlug} />;
}

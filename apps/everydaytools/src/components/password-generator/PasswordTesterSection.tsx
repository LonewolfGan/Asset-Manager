import React from 'react';
import { PasswordSecureField } from '@workspace/ui/controls';

export interface PasswordTesterSectionProps {
  value: string;
  onChange: (val: string) => void;
  onGenerate: () => void;
  isFr: boolean;
}

export const PasswordTesterSection: React.FC<PasswordTesterSectionProps> = ({
  value,
  onChange,
  onGenerate,
  isFr,
}) => {
  return (
    <div className="w-full max-w-xl mx-auto pt-6 border-t border-zinc-200/80 dark:border-white/10">
      <PasswordSecureField
        value={value}
        onChange={onChange}
        label={isFr ? 'Tester un mot de passe existant' : 'Test an existing password'}
        placeholder={isFr ? 'Saisir ou coller un mot de passe à tester...' : 'Enter or paste a password to test...'}
        showStrength
        allowCopy
        allowGenerate
        onGenerate={onGenerate}
        isFr={isFr}
      />
    </div>
  );
};

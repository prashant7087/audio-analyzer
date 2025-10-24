'use client';

import { useState } from 'react';
import LoginPage from '@/components/LoginPage';
import UploaderPage from '@/components/UploaderPage';

export default function Home() {
  const [user, setUser] = useState(null);

  return (
    <>
      {user ? (
        <UploaderPage userPhoneNumber={user} />
      ) : (
        <LoginPage onLoginSuccess={setUser} />
      )}
    </>
  );
}
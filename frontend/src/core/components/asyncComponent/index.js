import React from 'react';
import dynamic from 'next/dynamic';

import ComponentLoading from 'core/components/ComponentLoading';

function DefaultLoadingComponent() {
  return <ComponentLoading fullPage />;
}

export default (resolve, { loading = DefaultLoadingComponent, ssr = true }) =>
  dynamic(resolve, {
    loading,
    ssr,
  });

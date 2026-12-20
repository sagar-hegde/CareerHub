import { useCallback, useEffect, useState } from 'react';
import api, { msg } from '../services/api';

export default function useFetch(url, params) {
  const [data, setData] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('');
  const key = JSON.stringify(params || {});
  const load = useCallback(() => {
    setLoading(true);
    api.get(url, { params: JSON.parse(key) }).then((r) => { setData(r.data.data); setError(''); }).catch((e) => setError(msg(e))).finally(() => setLoading(false));
  }, [url, key]);
  useEffect(() => { load(); }, [load]);
  return { data, loading, error, reload: load };
}

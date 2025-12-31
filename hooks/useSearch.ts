
import { useState, useEffect, useRef } from 'react';
import { MemoryRecord, QueryResponse } from '../types';
import { apiClient } from '../services/api_client';

interface CacheEntry {
  data: QueryResponse;
  timestamp: number;
}

const SEARCH_CACHE = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export const useSemanticSearch = (query: string, memories: MemoryRecord[]) => {
  const [results, setResults] = useState<QueryResponse>({
    answer: '',
    sources: [],
    confidence: 0,
    isThinking: false,
    thoughts: []
  });

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!query || !query.trim()) {
      setResults({ 
        answer: '', 
        sources: memories || [], 
        confidence: 1, 
        isThinking: false, 
        thoughts: [] 
      });
      return;
    }

    const normalizedQuery = query.trim().toLowerCase();
    const cached = SEARCH_CACHE.get(normalizedQuery);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
      setResults(cached.data);
      return;
    }

    const performSearch = async () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
      abortControllerRef.current = new AbortController();

      setResults(prev => ({ ...prev, isThinking: true }));
      try {
        const backendResult = await apiClient.search(query);
        
        let finalResult = {
          ...backendResult,
          isThinking: false,
          thoughts: ["Backend query expansion completed", "Vector affinity score calculated", "Synthesizing response..."]
        };

        if (finalResult.sources.length === 0) {
          finalResult.answer = `No memories match '${query}' yet.\n\nTry searching for:\n• meetings from last week\n• ideas about product strategy\n• technical documents related to AI`;
          finalResult.confidence = 0;
        }
        
        SEARCH_CACHE.set(normalizedQuery, {
          data: finalResult,
          timestamp: Date.now()
        });
        
        setResults(finalResult);
      } catch (error: any) {
        if (error.name === 'AbortError') return;
        
        const filtered = memories.filter(m => 
          m.title.toLowerCase().includes(normalizedQuery) || 
          m.summary.toLowerCase().includes(normalizedQuery)
        );

        setResults({
          answer: filtered.length > 0 
            ? "Cloud reasoning offline. Using local indexing." 
            : `No memories match '${query}' in the local vault. Try a different term.`,
          sources: filtered.slice(0, 10),
          confidence: 0.1,
          isThinking: false,
          thoughts: ["Error: Remote intelligence unreachable"]
        });
      }
    };

    const timer = setTimeout(performSearch, 800); 
    return () => {
      clearTimeout(timer);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [query, memories]);

  return results;
};

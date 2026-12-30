'use client';

import React from 'react';
import {
  Activity,
  Box,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Layers,
  Monitor,
  Network,
  Radio,
  Search,
  Server,
  ShieldAlert,
  Workflow,
  Zap,
} from 'lucide-react';
import type { ComponentType } from '@/lib/grading/types';

interface ComponentIconProps {
  type: ComponentType;
  className?: string;
}

export function ComponentIcon({ type, className = 'h-4 w-4' }: ComponentIconProps) {
  switch (type) {
    case 'client':
      return <Monitor className={className} />;
    case 'dns':
      return <Globe className={className} />;
    case 'cdn':
      return <Network className={className} />;
    case 'load_balancer':
      return <Workflow className={className} />;
    case 'api_gateway':
      return <Layers className={className} />;
    case 'rate_limiter':
      return <ShieldAlert className={className} />;
    case 'app_server':
      return <Server className={className} />;
    case 'worker':
      return <Cpu className={className} />;
    case 'sql_db':
      return <Database className={className} />;
    case 'nosql_db':
      return <Box className={className} />;
    case 'cache':
      return <Zap className={className} />;
    case 'object_storage':
      return <HardDrive className={className} />;
    case 'search_index':
      return <Search className={className} />;
    case 'message_queue':
      return <Activity className={className} />;
    case 'websocket_server':
      return <Radio className={className} />;
    default:
      return <Server className={className} />;
  }
}

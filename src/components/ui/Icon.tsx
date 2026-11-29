import React from 'react';
import {
  AlertTriangle,
  Bell,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Download,
  ExternalLink,
  FileText,
  Flag,
  Globe,
  Home,
  LayoutGrid,
  ListFilter,
  Mail,
  MapPin,
  Menu,
  Mic,
  Phone,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  WifiOff,
  X,
} from 'lucide-react-native';
import type { IconName } from '@/domain/types';
import { useTheme } from '@/theme/useTheme';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

const DEFAULT_SIZE = 24;
const DEFAULT_STROKE_WIDTH = 1.8;

/**
 * Shared SVG icon wrapper mapping the Design System's 28 icon names
 * onto lucide-react-native icons with standardized 24x24 size and 1.8 strokeWidth.
 */
export const Icon = React.memo(function Icon({
  name,
  size = DEFAULT_SIZE,
  color,
  strokeWidth = DEFAULT_STROKE_WIDTH,
}: IconProps) {
  const theme = useTheme();
  const resolvedColor = color ?? theme.colors.textPrimary;

  switch (name) {
    case 'Home':
      return <Home size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Search':
      return <Search size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Grid':
      return <LayoutGrid size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Bookmark':
      return <Bookmark size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Menu':
      return <Menu size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Mic':
      return <Mic size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Filter':
      return <ListFilter size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Bell':
      return <Bell size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Check':
      return <Check size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'ChevronRight':
      return <ChevronRight size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'ChevronLeft':
      return <ChevronLeft size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'ChevronDown':
      return <ChevronDown size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'MapPin':
      return <MapPin size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Phone':
      return <Phone size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Mail':
      return <Mail size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Download':
      return <Download size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Share':
      return <Share2 size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'ExternalLink':
      return <ExternalLink size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Flag':
      return <Flag size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Shield':
      return <ShieldCheck size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'FileText':
      return <FileText size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Clock':
      return <Clock size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Alert':
      return <AlertTriangle size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'WifiOff':
      return <WifiOff size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Globe':
      return <Globe size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Close':
      return <X size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Scale':
      return <Scale size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
    case 'Database':
      return <Database size={size} color={resolvedColor} strokeWidth={strokeWidth} />;
  }
});

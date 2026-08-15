import {
  Activity, ArrowLeft, ArrowRight, AtSign, Building2, ChartNoAxesColumn, ChevronRight,
  ChevronsDownUp, ChevronsUpDown, CircleCheck,
  ClipboardList, Download, Dumbbell, Eye, EyeOff, Filter, Home, KeyRound, ListChecks, Lock, LockOpen, LogOut, Mail, PanelLeft, Pencil, Plus,
  RefreshCw, Save, Search, Server, Settings, Shield, Terminal, Trash2, User, Users, type LucideIcon,
} from 'lucide-react'
import { cn } from '../lib/utils'

const ICONS = {
  activity: Activity,
  'arrow-left': ArrowLeft,
  'arrow-right': ArrowRight,
  at: AtSign,
  building: Building2,
  chart: ChartNoAxesColumn,
  'check-circle': CircleCheck,
  'chevron-right': ChevronRight,
  clipboard: ClipboardList,
  collapse: ChevronsDownUp,
  download: Download,
  dumbbell: Dumbbell,
  edit: Pencil,
  expand: ChevronsUpDown,
  eye: Eye,
  'eye-off': EyeOff,
  filter: Filter,
  home: Home,
  key: KeyRound,
  'list-checks': ListChecks,
  lock: Lock,
  'lock-open': LockOpen,
  'log-out': LogOut,
  mail: Mail,
  panel: PanelLeft,
  plus: Plus,
  refresh: RefreshCw,
  save: Save,
  search: Search,
  server: Server,
  settings: Settings,
  shield: Shield,
  terminal: Terminal,
  trash: Trash2,
  user: User,
  users: Users,
} satisfies Record<string, LucideIcon>

export type IconName = keyof typeof ICONS

/** The one icon style in the app: 16px thin outline. */
export const Icon = ({ name, className }: { name: IconName; className?: string }) => {
  const Glyph = ICONS[name]
  return <Glyph aria-hidden="true" strokeWidth={1.75} className={cn('h-4 w-4 shrink-0', className)} />
}

export interface RegisterUserInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LogInUserInput {
  email: string;
  password: string;
}

export interface User extends RegisterUserInput {
  id: number;
  createdAt?: string; 
  updatedAt?: string;
}

export interface RegisterUserData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface SettingsFormValues extends RegisterUserInput {
  phoneNumber?: string;
  currentPassword: string;
  newPassword?: string;
  confirmNewPassword?: string;
  originalEmail?: string,

}

export interface LoginUserData {
  email: string;
  password: string;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  uid: string;
}


export interface SideNavProps {
  setView: React.Dispatch<React.SetStateAction<'home' | 'settings' | 'stickyNotesBoard'>>;
}

export type Note = {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  font: string;
  firebaseId: string;
  userId: string;
};

export default interface StickyNoteProps {
  id: number;
  text: string;
  color: string;
  font: string;
  onDelete: (id: number) => void;
  onTextChange: (id: number, newText: string) => void;
  onColorChange: (id: number, newColor: string) => void;
  onFontChange: (id: number, newFont: string) => void;
}

export interface notesBoardProps {
  userProfile: UserProfile | null;
  notes: Note[];
  setNotes: React.Dispatch<React.SetStateAction<Note[]>>;
}

export type DisplayBackground = {
  type: 'color' | 'image';
  value: string;
};

export type GridSettings = {
  columns: number;
  rows: number;
  gap: number;        // px between cells
  snap: boolean;      // widgets snap to cells while dragging
  showLines: boolean; // grid overlay while editing
};

export type Display = {
  id: string;
  name: string;
  mode: 'standard' | 'guest' | 'kid';
  background: DisplayBackground;
  orientation: 'portrait' | 'landscape';
  isActive: boolean;
  sleepTimer: number | null;
  pinLockEnabled: boolean;
  pinCode: string | null;
  widgets: [];
  autoRefreshInterval: null;
  createdAt: any;
  updatedAt: any;
  uid: string;
  // --- added for the window canvas ---
  grid: GridSettings;
  locked: boolean;     // pinned: the window is in display mode
  fullscreen: boolean; // go fullscreen when pinned
  hideCursor: boolean; // hide the cursor when pinned
  keepAwake: boolean;  // keep the screen awake when pinned
};

// What the settings form edits: everything except the bookkeeping fields.
export type DisplayFormValues = Omit<Display, 'id' | 'uid' | 'createdAt' | 'updatedAt'>;

//commom components

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
}

// widget wheel
export type WidgetId = 'stickyNotes'; // add new ids here: 'calendar' | 'lists' ...

export type WidgetDefinition = {
  id: WidgetId;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  color: string; // a design token from globals.css
  sizes: Record<WidgetSize, { width: number; height: number }>; // share of the window, 0 to 1
};

export interface WidgetWheelProps {
  items: WidgetDefinition[];
  selectedIds: WidgetId[];
  onToggle: (id: WidgetId) => void;
}

export type WidgetSize = 's' | 'm' | 'l';

// Where a widget sits on the window grid, counted in cells from 0.
export type PlacedWidget = {
  id: WidgetId;
  size: WidgetSize;
  col: number;
  row: number;
  w: number;
  h: number;
};

export interface WidgetWheelContainerProps {
  placed: PlacedWidget[];
  grid: GridSettings;
  onChange: (placed: PlacedWidget[]) => void;
}

export interface WindowWidgetProps {
  widget: PlacedWidget;
  grid: GridSettings;
  movable: boolean;
  onMove: (spot: PlacedWidget) => void;
  canResize: (size: WidgetSize) => boolean;
  onResize: (size: WidgetSize) => void;
  children: React.ReactNode;
}
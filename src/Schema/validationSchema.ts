import * as yup from 'yup';
import { widgetData } from '../Data/widgetData';

export const registerFormSchema = yup.object().shape({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});


export const logInFormSchema = yup.object().shape({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
});

export const settingsValidationSchema = yup.object({
  firstName: yup.string().required('First name is required'),
  lastName: yup.string().required('Last name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  phoneNumber: yup.string(),

  currentPassword: yup.string(),

  newPassword: yup
    .string()
    .min(8, 'Minimum 8 characters')
    .notRequired(),

  confirmNewPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords must match')
    .when('newPassword', {
      is: (val: string) => val && val.length > 0,
      then: (schema) => schema.required('Please confirm your new password'),
    }),
}).test(
  'require-current-password-if-changing',
  'Current password is required to change email or password',
  function (values) {
    const { currentPassword, newPassword, email, originalEmail } = values as any;
    const changingPassword = newPassword?.length > 0;
    const changingEmail = email !== originalEmail;

    if ((changingPassword || changingEmail) && !currentPassword) {
      return this.createError({ path: 'currentPassword' });
    }

    return true;
  }
);

export const displaySettingsSchema = yup.object().shape({
  name: yup
    .string()
    .required('Display name is required')
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be under 50 characters'),

  mode: yup
    .string()
    .oneOf(['standard', 'guest', 'kid'], 'Invalid mode')
    .required('Mode is required'),

  background: yup.object().shape({
    type: yup
      .string()
      .oneOf(['color', 'image'], 'Invalid background type')
      .required(),
    value: yup
      .string()
      .required('Background value is required'),
  }),

  orientation: yup
    .string()
    .oneOf(['portrait', 'landscape'], 'Invalid orientation')
    .required('Orientation is required'),

  isActive: yup.boolean().required(),

  sleepTimer: yup
    .number()
    .min(0)
    .nullable()
    .notRequired(),

  pinLockEnabled: yup.boolean().required(),

  pinCode: yup
    .string()
    .nullable()
    .when('pinLockEnabled', {
      is: true,
      then: (schema) => schema
        .required('PIN is required when PIN lock is enabled')
        .length(4, 'PIN must be exactly 4 digits')
        .matches(/^\d{4}$/, 'PIN must be 4 numbers'),
    }),

  widgets: yup.array(),
  autoRefreshInterval: yup.mixed().nullable(),

  // --- added for the window canvas ---
  grid: yup.object().shape({
    columns: yup.number().integer('Whole numbers only').min(2, 'Min 2').max(24, 'Max 24').required('Required'),
    rows: yup.number().integer('Whole numbers only').min(2, 'Min 2').max(24, 'Max 24').required('Required'),
    gap: yup.number().min(0, 'Min 0').max(32, 'Max 32').required('Required'),
    snap: yup.boolean().required(),
    showLines: yup.boolean().required(),
  }),
  locked: yup.boolean().required(),
  fullscreen: yup.boolean().required(),
  hideCursor: yup.boolean().required(),
  keepAwake: yup.boolean().required(),
});

// widget wheel: known widgets, whole grid cells, and each widget only once
const cell = yup.number().integer().min(0).required();
const span = yup.number().integer().min(1).required();

export const placedWidgetsSchema = yup
  .array()
  .of(
    yup
      .object({
        id: yup.string().oneOf(widgetData.map((widget) => widget.id)).required(),
        size: yup.string().oneOf(['s', 'm', 'l'] as const).required(),
        col: cell,
        row: cell,
        w: span,
        h: span,
      })
      .required(),
  )
  .required()
  .test(
    'unique-widgets',
    'A widget can only be added once',
    (list) => new Set(list.map((widget) => widget.id)).size === list.length,
  );
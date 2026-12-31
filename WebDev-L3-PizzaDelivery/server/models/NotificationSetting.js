import mongoose from 'mongoose';

const notificationSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'inventory_alerts',
      unique: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
    recipientEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    cronExpression: {
      type: String,
      default: '0 */6 * * *',
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
    lastAlertSentAt: {
      type: Date,
      default: null,
    },
    lastAlertSummary: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const NotificationSetting = mongoose.model('NotificationSetting', notificationSettingSchema);

export default NotificationSetting;

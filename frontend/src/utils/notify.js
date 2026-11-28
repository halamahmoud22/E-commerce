import i18n from '../i18n';

const ERROR_CODE_MAP = {
    PRODUCT_HAS_ORDERS: 'notifications.product_has_orders',
    CATEGORY_HAS_PRODUCTS: 'notifications.category_has_products',
    USER_HAS_ORDERS: 'notifications.user_has_orders',
    CANNOT_DELETE_SELF: 'notifications.cannot_delete_self',
    CANNOT_DELETE_SUPER_ADMIN: 'notifications.cannot_delete_super_admin',
    ONLY_SUPER_ADMIN_DELETE_ADMIN: 'notifications.only_super_admin_delete_admin',
};

/**
 * Translates an API Error object (checking structured error_code first, then message patterns).
 */
export function translateApiError(err) {
    if (!err) return i18n.t('common.error');

    const errorCode = err?.data?.error_code || err?.error_code;
    if (errorCode && ERROR_CODE_MAP[errorCode]) {
        return i18n.t(ERROR_CODE_MAP[errorCode]);
    }

    const msg = typeof err === 'string' ? err : err?.message || '';
    const lower = msg.toLowerCase();

    if (lower.includes('order_items') || (lower.includes('1451') && lower.includes('products'))) {
        return i18n.t('notifications.product_has_orders');
    }
    if (lower.includes('contains existing products') || lower.includes('مرتبط بمنتجات حالية')) {
        return i18n.t('notifications.category_has_products');
    }
    if (lower.includes('orders_user_id_foreign') || (lower.includes('1451') && lower.includes('users'))) {
        return i18n.t('notifications.user_has_orders');
    }

    return translateNotification(msg) || i18n.t('common.error');
}

/**
 * Maps known backend/system notification and toast messages to localized strings.
 * Falls back to raw message if no translation match is found.
 */
export function translateNotification(message, params = {}) {
    if (!message) return '';

    if (message.startsWith('notifications.') || message.startsWith('common.') || message.startsWith('store.')) {
        return i18n.t(message, params);
    }

    const lower = String(message).toLowerCase();

    if (lower.includes('order placed') || lower.includes('placed successfully')) {
        return i18n.t('notifications.order_placed_msg', params);
    }
    if (lower.includes('payment') && (lower.includes('successful') || lower.includes('confirmed'))) {
        return i18n.t('notifications.payment_success_msg', params);
    }
    if (lower.includes('payment') && lower.includes('failed')) {
        return i18n.t('notifications.payment_failed_msg', params);
    }
    if (lower.includes('unauthorized') || lower.includes('forbidden')) {
        return i18n.t('notifications.unauthorized');
    }
    if (lower.includes('server error') || lower.includes('could not connect')) {
        return i18n.t('notifications.server_error');
    }

    return message;
}

export default translateNotification;

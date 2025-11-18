import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

// Sample asset icon mappings
export const desktop_icon = Record({
    $id: Now.ID['desktop-icon'],
    table: 'x_1867688_floorpla_asset_icon',
    data: {
        asset_category: 'Hardware',
        subcategory: 'Computer',
        icon_url: 'https://cdn-icons-png.flaticon.com/512/689/689396.png',
        description: 'Desktop computer icon',
        active: true
    }
})

export const laptop_icon = Record({
    $id: Now.ID['laptop-icon'],
    table: 'x_1867688_floorpla_asset_icon',
    data: {
        asset_category: 'Hardware',
        subcategory: 'Laptop',
        icon_url: 'https://cdn-icons-png.flaticon.com/512/689/689394.png',
        description: 'Laptop computer icon',
        active: true
    }
})

export const printer_icon = Record({
    $id: Now.ID['printer-icon'],
    table: 'x_1867688_floorpla_asset_icon',
    data: {
        asset_category: 'Hardware',
        subcategory: 'Printer',
        icon_url: 'https://cdn-icons-png.flaticon.com/512/689/689372.png',
        description: 'Printer icon',
        active: true
    }
})

export const monitor_icon = Record({
    $id: Now.ID['monitor-icon'],
    table: 'x_1867688_floorpla_asset_icon',
    data: {
        asset_category: 'Hardware',
        subcategory: 'Monitor',
        icon_url: 'https://cdn-icons-png.flaticon.com/512/689/689367.png',
        description: 'Monitor icon',
        active: true
    }
})

export const phone_icon = Record({
    $id: Now.ID['phone-icon'],
    table: 'x_1867688_floorpla_asset_icon',
    data: {
        asset_category: 'Hardware',
        subcategory: 'Phone',
        icon_url: 'https://cdn-icons-png.flaticon.com/512/689/689383.png',
        description: 'Phone icon',
        active: true
    }
})
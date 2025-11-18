import '@servicenow/sdk/global'
import { Table, StringColumn, BooleanColumn } from '@servicenow/sdk/core'

export const x_1867688_floorpla_asset_icon = Table({
    name: 'x_1867688_floorpla_asset_icon',
    label: 'Asset Icon',
    schema: {
        asset_category: StringColumn({ 
            label: 'Asset Category', 
            maxLength: 100,
            mandatory: true 
        }),
        subcategory: StringColumn({ 
            label: 'Subcategory', 
            maxLength: 100 
        }),
        icon_url: StringColumn({ 
            label: 'Icon URL', 
            maxLength: 500,
            mandatory: true 
        }),
        description: StringColumn({ 
            label: 'Description', 
            maxLength: 255 
        }),
        active: BooleanColumn({ 
            label: 'Active', 
            default: 'true' 
        })
    },
    display: 'asset_category',
    actions: ['create', 'read', 'update', 'delete'],
    accessible_from: 'public',
    allow_web_service_access: true
})
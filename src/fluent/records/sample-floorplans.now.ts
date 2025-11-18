import '@servicenow/sdk/global'
import { Record } from '@servicenow/sdk/core'

export const sample_floorplan = Record({
    $id: Now.ID['sample-floorplan-1'],
    table: 'x_1867688_floorpla_floorplan',
    data: {
        name: 'Office Floor 1',
        description: 'Main office floor with workstations and meeting rooms',
        image_url: 'https://example.com/path/to/floorplan.png',
        width: '800',
        height: '600',
        active: true
    }
})

export const sample_floorplan_2 = Record({
    $id: Now.ID['sample-floorplan-2'],
    table: 'x_1867688_floorpla_floorplan',
    data: {
        name: 'Office Floor 2',
        description: 'Second floor with executive offices',
        image_url: 'https://example.com/path/to/floorplan2.png',
        width: '800',
        height: '600',
        active: true
    }
})
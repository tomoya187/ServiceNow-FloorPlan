import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import floorplanPage from '../../client/index.html'

export const floorplan_tracker_page = UiPage({
    $id: Now.ID['floorplan-tracker-page'], 
    endpoint: 'x_1867688_floorpla_floorplan_tracker.do',
    description: 'Interactive floorplan asset and user tracking interface',
    category: 'general',
    html: floorplanPage,
    direct: true
})
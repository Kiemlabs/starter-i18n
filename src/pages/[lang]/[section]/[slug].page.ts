import type { LoadContext } from 'kiem/types'
import { cityPaths, city } from '../../../trips'

export const paths = cityPaths
export const load = ({ params }: LoadContext) => city(params)

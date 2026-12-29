import type { LoadContext } from 'kiem/types'
import { homePaths, overview } from '../../trips'

export const paths = homePaths
export const load = ({ params }: LoadContext) => overview(params)

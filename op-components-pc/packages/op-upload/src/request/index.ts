import axios from 'axios'
// import mpAdapter from './mpAdapter'
import { isMiniProgram } from '../Utils'

if (isMiniProgram()) {
  // axios.defaults.adapter = mpAdapter
}

export default axios

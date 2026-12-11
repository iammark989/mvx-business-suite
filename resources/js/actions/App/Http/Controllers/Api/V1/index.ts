import AuthController from './AuthController'
import CustomerController from './CustomerController'
const V1 = {
    AuthController: Object.assign(AuthController, AuthController),
CustomerController: Object.assign(CustomerController, CustomerController),
}

export default V1
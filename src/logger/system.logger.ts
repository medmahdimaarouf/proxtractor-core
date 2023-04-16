import { Logger } from "./logger"

import * as chalk from "chalk";
import * as moment from "moment";

const log = console.log;

const WARN_HEX = "#fffb27";
const ERROR_HEX = "#ff1414";
const SUCCESS_HEX = "#9cdd08";
const INFO_HEX = "#999999";

const LHex = (hex: string) => chalk.hex(hex);

const LWarrning = LHex(WARN_HEX);
const LError = LHex(ERROR_HEX);
const LSuccess = LHex(SUCCESS_HEX);
const LINFO = LHex(INFO_HEX);

export class SystemLogger extends Logger {
    constructor() {
        super()
    }
    debug(message: any, ...args: []): void {
        this.info(message, ...args)
    }

    success(message: any, ...args: []): void {
        return log(`-[${moment(new Date()).format('DD/MM/YYYY hh:mm:ss')}] `, chalk.greenBright('SUCCESS : ', message, args))
    }

    error(message: any, ...args: []): void {
        return log(`-[${moment(new Date()).format('DD/MM/YYYY hh:mm:ss')}] `, chalk.redBright('ERROR : ', message, args));
    }

    info(message: any, ...args: []): void {
        return log(`-[${moment(new Date()).format('DD/MM/YYYY hh:mm:ss')}] `, LINFO('INFO : ', message, args));
    }

    warrning(message: any, ...args: []): void {
        return log(`-[${moment(new Date()).format('DD/MM/YYYY hh:mm:ss')}] `, LWarrning('WARRNING : ', message, args));
    }
}
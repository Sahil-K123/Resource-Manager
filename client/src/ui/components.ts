import Table from 'cli-table3';
import chalk from 'chalk';

/**
 * Prints a standardized, bordered header using ASCII art.
 */
export const printHeader = (title: string, width: number = 46) => {

    const titleLen = title.length;
    const padTotal = width - titleLen - 4; // 2 for borders, 2 for spaces
    const padLeft = Math.floor(padTotal / 2);
    const padRight = padTotal - padLeft;

    const topBorder = '╔' + '═'.repeat(width - 2) + '╗';
    const bottomBorder = '╚' + '═'.repeat(width - 2) + '╝';
    const middle = '║ ' + ' '.repeat(padLeft) + title + ' '.repeat(padRight) + ' ║';

    console.log(chalk.cyan(`\n${topBorder}\n${middle}\n${bottomBorder}\n`));
};

/**
 * Creates and returns a standardized cli-table3 instance.
 */
export const createTable = (headers: string[]): Table.Table => {
    return new Table({
        head: headers,
        style: {
            head: ['cyan'],
            border: ['grey']
        }
    });
};

/**
 * Prints a simple colored section title.
 */
export const printSectionTitle = (title: string) => {
    console.log(chalk.yellow(`\n--- ${title} ---`));
};

/**
 * Prints a success message.
 */
export const printSuccess = (msg: string) => {
    console.log(chalk.green(`\n[SUCCESS] ${msg}`));
};

/**
 * Prints an error message.
 */
export const printError = (msg: string) => {
    console.log(chalk.red(`\n[ERROR] ${msg}`));
};

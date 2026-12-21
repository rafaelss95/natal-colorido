import { CHECKOUT_URL } from '#source/checkout-link';
import { checkoutProblems } from '#source/checkout-price';
import { reportProblems } from '#source/problem-report';

const response = await fetch(CHECKOUT_URL);
const answer = { status: response.status, text: await response.text() };
process.exitCode = reportProblems(checkoutProblems(answer, new Date()));

import {notFound} from 'next/navigation';
import {isTelegramMode} from '@/lib/telegram/mode';
export default function CityPage(){if(!isTelegramMode())notFound();return null;}


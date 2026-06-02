import { MoreVertical, Search, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const media = '/metronic/media';

const channelStats = [
    ['brand-logos/linkedin-2.svg', '9.3k', 'Amazing mates'],
    ['brand-logos/youtube-2.svg', '24k', 'Lessons Views'],
    ['brand-logos/instagram-03.svg', '608', 'New subscribers'],
    ['brand-logos/tiktok.svg', '2.5k', 'Stream audience'],
];

const teams = [
    ['Product Management', 'Product development & lifecycle', '21 Oct, 2024', ['300-4.png', '300-1.png', '300-2.png']],
    ['Marketing Team', 'Campaigns and market growth', '15 Oct, 2024', ['300-3.png', '300-5.png', '300-6.png']],
    ['HR Department', 'People operations and hiring', '10 Oct, 2024', ['300-7.png', '300-8.png', '300-9.png']],
    ['Sales Division', 'Customer relations and revenue', '05 Oct, 2024', ['300-10.png', '300-11.png', '300-12.png']],
];

function AvatarStack({ avatars, plus = '+10' }) {
    return (
        <div className="flex -space-x-2">
            {avatars.map((avatar) => (
                <img key={avatar} className="relative size-[30px] shrink-0 rounded-full ring-1 ring-white hover:z-10" src={`${media}/avatars/${avatar}`} alt="" />
            ))}
            <span className="relative inline-flex size-[30px] shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-white ring-1 ring-white hover:z-10">
                {plus}
            </span>
        </div>
    );
}

function Rating() {
    return (
        <div className="flex items-center gap-0.5 text-amber-400">
            {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} size={14} fill="currentColor" />
            ))}
        </div>
    );
}

export function DashboardPage() {
    const { user } = useAuth();

    return (
        <>
            <div className="kt-container-fixed">
                <div className="flex flex-wrap items-center justify-between gap-5 pb-7">
                    <div className="flex flex-col justify-center gap-2">
                        <h1 className="text-xl font-medium leading-none text-mono">Dashboard</h1>
                        <div className="flex items-center gap-2 text-sm font-normal text-secondary-foreground">
                            Central Hub for Personal Customization
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <button className="kt-btn kt-btn-outline">View Profile</button>
                    </div>
                </div>
            </div>

            <div className="kt-container-fixed">
                <div className="grid gap-5 lg:gap-7">
                    <div className="grid items-stretch gap-y-5 lg:grid-cols-3 lg:gap-7">
                        <div className="lg:col-span-1">
                            <div className="grid h-full grid-cols-2 items-stretch gap-5 lg:gap-7">
                                {channelStats.map(([logo, value, label]) => (
                                    <div key={label} className="kt-card channel-stats-bg h-full flex-col justify-between gap-6 bg-cover bg-[right_top_-1.7rem] bg-no-repeat">
                                        <img alt="" className="ms-5 mt-4 w-7" src={`${media}/${logo}`} />
                                        <div className="flex flex-col gap-1 px-5 pb-4">
                                            <span className="text-3xl font-semibold text-mono">{value}</span>
                                            <span className="text-sm font-normal text-secondary-foreground">{label}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="kt-card h-full flex-col">
                                <div className="kt-card-content entry-callout-bg bg-[length:80%] bg-[position:175%_25%] bg-no-repeat p-10">
                                    <div className="flex flex-col justify-center gap-4">
                                        <AvatarStack avatars={['300-4.png', '300-1.png', '300-2.png']} plus="S" />
                                        <h2 className="text-xl font-semibold text-mono">
                                            Connect Today & Join
                                            <br />
                                            the <a className="kt-link" href="#">KeenThemes Network</a>
                                        </h2>
                                        <p className="text-sm font-normal leading-6 text-secondary-foreground">
                                            Enhance your projects with premium themes and
                                            <br />
                                            templates. Join the KeenThemes community today
                                            <br />
                                            for top-quality designs and resources.
                                        </p>
                                    </div>
                                </div>
                                <div className="kt-card-footer justify-center">
                                    <a className="kt-link kt-link-underlined kt-link-dashed" href="#">Get Started</a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid items-stretch gap-5 lg:grid-cols-3 lg:gap-7">
                        <div className="lg:col-span-1">
                            <div className="kt-card h-full flex-col">
                                <div className="kt-card-header">
                                    <h3 className="kt-card-title">Highlights</h3>
                                    <button className="kt-btn kt-btn-icon kt-btn-outline">
                                        <MoreVertical size={16} />
                                    </button>
                                </div>
                                <div className="kt-card-content flex flex-col gap-4 p-5 lg:p-7 lg:pt-4">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-sm font-normal text-secondary-foreground">All time sales</span>
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-3xl font-semibold text-mono">$295.7k</span>
                                            <span className="kt-badge kt-badge-outline kt-badge-success">+2.7%</span>
                                        </div>
                                    </div>
                                    <div className="mb-1.5 flex items-center gap-1">
                                        <div className="h-2 w-full max-w-[60%] rounded-sm bg-emerald-500" />
                                        <div className="h-2 w-full max-w-[25%] rounded-sm bg-rose-500" />
                                        <div className="h-2 w-full max-w-[15%] rounded-sm bg-violet-500" />
                                    </div>
                                    <div className="mb-1 flex flex-wrap items-center gap-4">
                                        {['Metronic', 'Bundle', 'MetronicNest'].map((label, index) => (
                                            <div key={label} className="flex items-center gap-1.5">
                                                <span className={`size-2 rounded-full ${['bg-emerald-500', 'bg-rose-500', 'bg-violet-500'][index]}`} />
                                                <span className="text-sm font-normal text-slate-700">{label}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="border-b border-slate-200" />
                                    <div className="grid gap-3">
                                        {[
                                            ['Online Store', '$172k', '3.9%', 'text-emerald-500'],
                                            ['Facebook', '$85k', '0.7%', 'text-rose-500'],
                                            ['Instagram', '$36k', '8.2%', 'text-emerald-500'],
                                        ].map(([label, amount, change, tone]) => (
                                            <div key={label} className="flex flex-wrap items-center justify-between gap-2">
                                                <span className="text-sm font-normal text-mono">{label}</span>
                                                <div className="flex gap-6 text-sm font-medium text-slate-700">
                                                    <span>{amount}</span>
                                                    <span className={tone}>{change}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="kt-card h-full flex-col">
                                <div className="kt-card-header">
                                    <h3 className="kt-card-title">Earnings</h3>
                                    <div className="flex items-center gap-5">
                                        <label className="flex items-center gap-2 text-sm text-slate-600">
                                            <input className="kt-checkbox" type="checkbox" />
                                            Referrals only
                                        </label>
                                        <select className="ha-input h-9 w-36">
                                            <option>1 month</option>
                                            <option>3 month</option>
                                            <option>6 month</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="kt-card-content flex grow flex-col justify-end px-3 py-6">
                                    <div className="grid h-64 grid-cols-12 items-end gap-3 px-2">
                                        {[38, 52, 44, 68, 56, 76, 64, 72, 88, 70, 82, 94].map((height, index) => (
                                            <div key={index} className="rounded-t-md bg-brand-500/80" style={{ height: `${height}%` }} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid items-stretch gap-5 lg:grid-cols-3 lg:gap-7">
                        <div className="lg:col-span-1">
                            <div className="kt-card h-full flex-col">
                                <div className="kt-card-content p-5 lg:p-7 lg:pt-6">
                                    <div className="mb-7 flex flex-wrap items-center justify-between gap-5">
                                        <div className="flex flex-col gap-1">
                                            <span className="text-xl font-semibold text-mono">Team Meeting</span>
                                            <span className="text-sm font-semibold text-slate-700">09:00 - 09:30</span>
                                        </div>
                                        <img alt="" className="size-7" src={`${media}/brand-logos/zoom.svg`} />
                                    </div>
                                    <p className="mb-8 text-sm font-normal leading-6 text-slate-700">
                                        Team meeting to discuss strategies, outline
                                        <br />
                                        project milestones, define key goals, and
                                        <br />
                                        establish clear timelines.
                                    </p>
                                    <div className="flex gap-10 rounded-lg bg-slate-100 p-5">
                                        <div className="flex flex-col gap-5">
                                            <div className="text-sm font-normal text-slate-700">Location</div>
                                            <div className="pt-1.5 text-sm font-medium text-slate-700">Amsterdam</div>
                                        </div>
                                        <div className="flex flex-col gap-5">
                                            <div className="text-sm font-normal text-slate-700">Team</div>
                                            <AvatarStack avatars={['300-4.png', '300-1.png', '300-2.png']} />
                                        </div>
                                    </div>
                                </div>
                                <div className="kt-card-footer justify-center">
                                    <a className="kt-link kt-link-underlined kt-link-dashed" href="#">Join Meeting</a>
                                </div>
                            </div>
                        </div>

                        <div className="lg:col-span-2">
                            <div className="kt-card h-full min-w-full flex-col">
                                <div className="kt-card-header">
                                    <h3 className="kt-card-title">Teams</h3>
                                    <div className="kt-input max-w-48">
                                        <Search size={15} />
                                        <input placeholder="Search Teams" type="text" />
                                    </div>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="kt-table table-fixed">
                                        <thead>
                                            <tr>
                                                <th className="w-[50px]"><input className="kt-checkbox" type="checkbox" /></th>
                                                <th className="w-[280px]">Team</th>
                                                <th className="w-[125px]">Rating</th>
                                                <th className="w-[135px]">Last Modified</th>
                                                <th className="w-[125px]">Members</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {teams.map(([team, description, modified, avatars]) => (
                                                <tr key={team}>
                                                    <td><input className="kt-checkbox" type="checkbox" /></td>
                                                    <td>
                                                        <div className="flex flex-col gap-2">
                                                            <a className="text-sm font-medium leading-none text-mono hover:text-brand-600" href="#">{team}</a>
                                                            <span className="text-xs font-normal leading-3 text-secondary-foreground">{description}</span>
                                                        </div>
                                                    </td>
                                                    <td><Rating /></td>
                                                    <td className="text-sm text-slate-600">{modified}</td>
                                                    <td><AvatarStack avatars={avatars} plus="+5" /></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

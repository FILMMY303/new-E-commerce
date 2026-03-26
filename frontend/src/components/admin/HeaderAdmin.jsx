// rafce

import useEcomStore from '../../store/ecom-store'

const HeaderAdmin = () => {
    const user = useEcomStore((state) => state.user)

    return (
        <header className='bg-white h-16 flex items-center justify-between px-6 border-b border-slate-200'>
            <div>
                <p className='text-sm uppercase tracking-[0.2em] text-slate-400'>Store Console</p>
                <h1 className='font-semibold text-slate-900'>Owner / Admin Workspace</h1>
            </div>

            <div className='text-right'>
                <p className='font-semibold text-slate-900'>{user?.email}</p>
                <p className='text-sm text-slate-500'>{user?.role}</p>
            </div>
        </header>
    )
}

export default HeaderAdmin
const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-content">
                <p>&copy; {new Date().getFullYear()} Junaid Biswas | Contact: +919907927383</p>
                <p className="footer-subtext">A Personal Project built with MERN Stack</p>
            </div>
        </footer>
    );
};
export default Footer;

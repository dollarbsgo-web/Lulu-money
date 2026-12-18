"use client";
import React from "react";
export class Safe extends React.Component<{children?:React.ReactNode;name?:string},{e:string}>{
 state={e:""};
 static getDerivedStateFromError(e:any){return {e:String(e?.message||e)};}
 componentDidCatch(e:any){console.error(e);}
 render(){return this.state.e?<div className="card p-3 my-3 text-xs text-red-600 break-all">এই অংশটি দেখাতে সমস্যা হয়েছে ({this.props.name}): {this.state.e}</div>:this.props.children;}}
